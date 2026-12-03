export function initials(name: string) { return name.split(/\s+/).slice(0, 2).map(x => x[0]?.toUpperCase()).join('') }
