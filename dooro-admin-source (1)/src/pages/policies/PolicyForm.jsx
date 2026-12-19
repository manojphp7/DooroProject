import { useParams } from 'react-router-dom';
import FormShell from '../../components/FormShell';
import useResourceForm, { useOptions } from '../../components/useResourceForm';
import { Card, Input, Select } from '../../components/ui';
import { PAYMENT_STATUS, PLANS, POLICY_STATUS, opts, toInputDate, getMediaUrl } from '../../utils';
import MediaImage from '../../components/MediaImage';

const initial = {
  shop_detail_id: '', policy_number: '', plan_id: 'basic', plan_name: 'Basic Cover',
  premium_amount: '100', start_date: '', end_date: '', status: 'pending',
  payment_status: 'pending', payment_intent_id: '',
};

function ShopImages({ shop }) {
  if (!shop) return null;
  const imgs = [
    ['Front', shop.front_image],
    ['Close-up', shop.closeup_image],
    ['Serial', shop.serial_image],
  ].filter(([, raw]) => Boolean(getMediaUrl(raw)));

  return (
    <Card className="p-5">
      <h3 className="text-sm font-semibold text-gray-900">{shop.shop_name}</h3>
      <p className="mt-1 text-xs text-gray-500">{shop.address}</p>
      <p className="text-xs text-gray-500">{shop.mobile} · {shop.shop_type}</p>
      {shop.owner && <p className="mt-1 text-xs text-gray-500">Owner: {shop.owner.name} ({shop.owner.email})</p>}
      {imgs.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {imgs.map(([label, raw]) => (
            <div key={label}>
              <MediaImage
                src={raw}
                alt={label}
                linkToOriginal
                className="aspect-square w-full rounded-lg border border-gray-200 object-cover"
                fallback={
                  <div className="flex aspect-square w-full items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 text-[11px] text-gray-400">
                    N/A
                  </div>
                }
              />
              <span className="mt-1 block text-center text-[11px] text-gray-500">{label}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export default function PolicyForm() {
  const { id } = useParams();
  const { shops } = useOptions();
  const state = useResourceForm({
    endpoint: '/admin/policies',
    id,
    initial,
    listPath: '/policies',
    fromApi: (r) => ({
      shop_detail_id: String(r.shop_detail_id ?? ''),
      policy_number: r.policy_number || '',
      plan_id: r.plan_id || '',
      plan_name: r.plan_name || '',
      premium_amount: r.premium_amount ?? '',
      start_date: toInputDate(r.start_date),
      end_date: toInputDate(r.end_date),
      status: r.status || 'pending',
      payment_status: r.payment_status || 'pending',
      payment_intent_id: r.payment_intent_id || '',
    }),
  });
  const { form, set, bind, isEdit, record } = state;

  const onPlan = (e) => {
    const v = e.target.value;
    set('plan_id', v);
    if (!isEdit && PLANS[v]) {
      set('plan_name', PLANS[v].name);
      set('premium_amount', String(PLANS[v].price));
    }
  };

  return (
    <FormShell
      title={isEdit ? 'Edit policy' : 'New policy'}
      cancelTo="/policies"
      state={state}
      side={isEdit ? <ShopImages shop={record?.shop} /> : null}
    >
      <Select
        label="Shop"
        required
        placeholder="Select a shop"
        options={shops.map((s) => ({ value: String(s.id), label: `${s.shop_name} (#${s.id})` }))}
        {...bind('shop_detail_id')}
      />
      <Input
        label="Policy number"
        required={isEdit}
        hint={isEdit ? undefined : 'Leave blank to auto-generate'}
        {...bind('policy_number')}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Plan id"
          required
          options={Object.keys(PLANS).map((k) => ({ value: k, label: k }))}
          {...bind('plan_id')}
          onChange={onPlan}
        />
        <Input label="Plan name" required {...bind('plan_name')} />
      </div>
      <Input label="Premium amount (£)" type="number" step="0.01" min="0" required {...bind('premium_amount')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Start date" type="date" value={form.start_date} onChange={(e) => set('start_date', e.target.value)} error={state.errors.start_date?.[0]} />
        <Input label="End date" type="date" value={form.end_date} onChange={(e) => set('end_date', e.target.value)} error={state.errors.end_date?.[0]} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Status" required options={opts(POLICY_STATUS)} {...bind('status')} />
        <Select label="Payment status" required options={opts(PAYMENT_STATUS)} {...bind('payment_status')} />
      </div>
      <Input label="Payment intent id" {...bind('payment_intent_id')} />
    </FormShell>
  );
}