/**
 * Tiny classname joiner: filters out falsy values and joins with spaces.
 * Keeps base components dependency-free (no clsx needed for this boilerplate).
 *
 * @example cn('px-4', isActive && 'bg-primary-500', undefined) // "px-4 bg-primary-500"
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
