// One profile on its own: the project with nothing the profile does not show. It is what goes in the files meant for
// someone else, the Typst `.zip` and the JSON of a single profile: the CV comes out the same, and the rest of the bank,
// the other profiles and the earlier versions stay home.

import { resolveLayout } from "./project.ts";
import { entryKey, itemKey, shown, skillKey, summaryOf } from "./select.ts";
import { styleOf } from "./templates.ts";
import type { Entry, Priority, Profile, Project, SkillGroup } from "./types.ts";

/** The project with only the profile `profileId` and what it shows. */
export function onlyProfile(project: Project, profileId: string): Project {
  const profile = project.profiles[profileId];
  if (!profile) throw new Error(`no profile "${profileId}"`);
  const style = styleOf(project, profileId);
  const overrides: Record<string, boolean> = {};
  const kept = (key: string, priority?: Priority) => {
    if (!shown(profile, key, priority)) return false;
    // What was left out is gone, so only the exceptions that put something in still say anything.
    if (profile.overrides?.[key]) overrides[key] = true;
    return true;
  };

  const entries: Record<string, Entry> = {};
  const sections = profile.sections
    .map((section) => {
      const blocks = section.blocks.filter((b) => b.type !== "entry" || kept(entryKey(b.entry), project.entries[b.entry]?.priority));
      for (const b of blocks) {
        if (b.type !== "entry" || !project.entries[b.entry]) continue;
        const { items, ...entry } = project.entries[b.entry];
        entries[b.entry] ??= entry;
        // The built-in styles leave the items out of a compact section; a style of one's own may not.
        if (items && (style.custom || !section.compact)) entries[b.entry].items = items.filter((it) => kept(itemKey(b.entry, it.id), it.priority));
      }
      return { ...section, blocks, emptied: section.blocks.length > 0 && blocks.length === 0 };
    })
    .filter((s) => !s.emptied)
    .map(({ emptied: _, ...s }) => s);

  const skills: Record<string, SkillGroup> = {};
  const rows = profile.skills
    .map((row) =>
      row.filter((id) => {
        const group = Object.hasOwn(project.skills, id) && project.skills[id];
        if (!group) return false;
        const items = group.items.filter((s) => kept(skillKey(id, s.id), s.priority));
        if (group.items.length && !items.length) return false;
        skills[id] = { ...group, items };
        return true;
      }),
    )
    .filter((row) => row.length > 0);

  const { summaryShort: _short, overrides: _overrides, layout: whole, ...rest } = profile;
  const { summaryLength: _length, ...layout } = whole ?? {};
  const only: Profile = { ...rest, contacts: profile.contacts.filter((k) => project.contacts[k]), skills: rows, summary: summaryOf(profile), sections };
  if (Object.keys(overrides).length) only.overrides = overrides;
  if (whole) only.layout = layout;

  const photo = resolveLayout(profile.layout).photo !== "none" && project.person.photo ? project.person.photo : null;
  const { assets, templates, history: _history, ...base } = project;
  const result: Project = {
    ...base,
    person: { ...project.person, photo },
    contacts: Object.fromEntries(only.contacts.map((k) => [k, project.contacts[k]])),
    skills,
    entries,
    profiles: { [profileId]: only },
  };
  if (photo && assets?.[photo]) result.assets = { [photo]: assets[photo] };
  if (style.custom) result.templates = { [style.id]: templates![style.id] };
  return structuredClone(result);
}
