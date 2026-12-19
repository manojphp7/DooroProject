import { useParams } from 'react-router-dom';
import FormShell from '../../components/FormShell';
import useResourceForm, { useOptions } from '../../components/useResourceForm';
import { Badge, Card, Input, Select, Textarea } from '../../components/ui';
import { CLAIM_STATUS, fmtDate, fmtDateTime, money, opts, toInputDate, getMediaUrl } from '../../utils';
import MediaImage from '../../components/MediaImage';

const initial = {
  policy_id: '', user_id: '', reason: '', description: '', incident_date: '',
  claim_amount: '0', status: 'pending', admin_notes: '',
};

function Info({ record }) {
  if (!record) return null;
  const images = Array.isArray(record.images) ? record.images : [];

  return (
    <>
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">{record.claim_number}</h3>
          <Badge value={record.status} />
        </div>
        <dl className="mt-3 space-y-1.5 text-xs text-gray-600">
          <div className="flex justify-between"><dt>Submitted</dt><dd>{fmtDateTime(record.created_at)}</dd></div>
          <div className="flex justify-between"><dt>Resolved</dt><dd>{record.resolved_at ? fmtDateTime(record.resolved_at) : '—'}</dd></div>
          <div className="flex justify-between"><dt>Policy premium</dt><dd>{money(record.policy?.premium_amount)}</dd></div>
          <div className="flex justify-between"><dt>Policy period</dt><dd>{fmtDate(record.policy?.start_date)} → {fmtDate(record.policy?.end_date)}</dd></div>
        </dl>
      </Card>

      {record.shop && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-900">{record.shop.shop_name}</h3>
          <p className="mt-1 text-xs text-gray-500">{record.shop.address}</p>
          <p className="text-xs text-gray-500">{record.shop.mobile} · {record.shop.shop_type}</p>
        </Card>
      )}

      <Card className="p-5">
        <h3 className="mb-3 text-sm font-semibold text-gray-900">Images ({images.length})</h3>
        {images.length === 0 ? (
          <p className="text-xs text-gray-500">No images uploaded</p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {images.map((img, idx) => {
              const rawSrc = img?.url || img?.path || img?.image_path || '';
              return (
                <MediaImage
                  key={img?.id ?? idx}
                  src={rawSrc}
                  alt={`Claim image ${idx + 1}`}
                  linkToOriginal={Boolean(getMediaUrl(rawSrc))}
                  className="aspect-square w-full rounded-lg border border-gray-200 object-cover"
                  fallback={
                    <div className="flex aspect-square w-full items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 text-[11px] text-gray-400">
                      N/A
                    </div>
                  }
                />
              );
            })}
          </div>
        )}
      </Card>
    </>
  );
}

export default function ClaimForm() {
  const { id } = useParams();
  const { users, policies } = useOptions();
  const state = useResourceForm({
    endpoint: '/admin/claims',
    id,
    initial,
    listPath: '/claims',
    fromApi: (r) => ({
      policy_id: String(r.policy_id ?? ''),
      user_id: String(r.user_id ?? ''),
      reason: r.reason || '',
      description: r.description || '',
      incident_date: toInputDate(r.incident_date),
      claim_amount: r.claim_amount ?? '0',
      status: r.status || 'pending',
      admin_notes: r.admin_notes || '',
    }),
  });
  const { form, set, bind, record } = state;

  return (
    <FormShell title="Edit claim" cancelTo="/claims" state={state} side={<Info record={record} />}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Policy number"
          required
          placeholder="Select policy"
          options={policies.map((p) => ({ value: String(p.id), label: p.policy_number }))}
          {...bind('policy_id')}
        />
        <Select
          label="User"
          required
          placeholder="Select user"
          options={users.map((u) => ({ value: String(u.id), label: `${u.name} (${u.email})` }))}
          {...bind('user_id')}
        />
      </div>
      <Input label="Reason" required {...bind('reason')} />
      <Textarea label="Description" rows={3} {...bind('description')} />
      <Input
        label="Incident date"
        type="date"
        value={form.incident_date}
        onChange={(e) => set('incident_date', e.target.value)}
        error={state.errors.incident_date?.[0]}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Claim amount (£)" type="number" step="0.01" min="0" required {...bind('claim_amount')} />
        <Select label="Status" required options={opts(CLAIM_STATUS)} {...bind('status')} />
      </div>
      <Textarea label="Admin notes" rows={4} {...bind('admin_notes')} />
    </FormShell>
  );
}