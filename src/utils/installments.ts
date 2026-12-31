export function validInstallmentOptions(options: number[], maximum: number): boolean {
  return Array.isArray(options) &&
    options.length > 0 &&
    Number.isInteger(maximum) &&
    maximum > 0 &&
    options.every(value => Number.isInteger(value) && value > 0 && value <= maximum) &&
    new Set(options).size === options.length &&
    Math.max(...options) === maximum;
}
