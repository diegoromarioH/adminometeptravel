export const PROPOSAL_DEFAULTS = {
  version: 1,
  total_amount: '',
  currency: 'USD',
  deposit_required: false,
  deposit_type: 'none',
  deposit_amount: '',
  payment_methods: [],
  payment_due_hours: 24,
  payment_instructions: '',
  cancellation_policy: '',
  refund_policy: '',
  check_in_time: '',
  check_out_time: '',
  message: '',
  expires_at: '',
};

export function normalizeProposal(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    ...PROPOSAL_DEFAULTS,
    ...source,
    total_amount: source.total_amount ?? '',
    deposit_amount: source.deposit_amount ?? '',
    payment_due_hours: source.payment_due_hours ?? 24,
    payment_methods: Array.isArray(source.payment_methods) ? source.payment_methods : [],
  };
}

export function serializeProposal(proposal) {
  const p = normalizeProposal(proposal);
  return {
    ...p,
    total_amount: p.total_amount === '' ? null : Number(p.total_amount),
    deposit_amount: p.deposit_amount === '' ? null : Number(p.deposit_amount),
    payment_due_hours: p.payment_due_hours === '' ? null : Number(p.payment_due_hours),
    payment_methods: Array.isArray(p.payment_methods) ? p.payment_methods.filter(Boolean) : [],
    expires_at: p.expires_at || null,
  };
}

export function proposalHasAmount(proposal) {
  const total = Number(proposal?.total_amount);
  return Number.isFinite(total) && total > 0;
}
