export function validatePasswordPolicy(pw: string, policy: {
  minLength: number
  requireUpper: boolean
  requireLower: boolean
  requireNumber: boolean
  requireSymbol: boolean
}) {
  const issues: string[] = []
  if (pw.length < policy.minLength) issues.push(`Mínimo ${policy.minLength} caracteres`)
  if (policy.requireUpper && !/[A-Z]/.test(pw)) issues.push('1 letra maiúscula')
  if (policy.requireLower && !/[a-z]/.test(pw)) issues.push('1 letra minúscula')
  if (policy.requireNumber && !/[0-9]/.test(pw)) issues.push('1 número')
  if (policy.requireSymbol && !/[^A-Za-z0-9]/.test(pw)) issues.push('1 símbolo')
  return issues
}