export enum RuleStatus {
  Enabled = 'enabled',
  Disabled = 'disabled',
  Archived = 'archived',
}

export enum RuleConditionOperator {
  Equals = 'equals',
  NotEquals = 'not_equals',
  Exists = 'exists',
  NotExists = 'not_exists',
  GreaterThan = 'greater_than',
  GreaterThanOrEqual = 'greater_than_or_equal',
  LessThan = 'less_than',
  LessThanOrEqual = 'less_than_or_equal',
  Contains = 'contains',
  In = 'in',
  NotIn = 'not_in',
}
