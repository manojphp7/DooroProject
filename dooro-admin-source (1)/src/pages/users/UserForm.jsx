import { useParams } from 'react-router-dom';
import FormShell from '../../components/FormShell';
import useResourceForm from '../../components/useResourceForm';
import { Checkbox, Input, Select } from '../../components/ui';
import { ROLES, opts } from '../../utils';

const initial = {
  name: '', email: '', phone: '', password: '', role: 'customer', email_verified: false,
};

export default function UserForm() {
  const { id } = useParams();
  const state = useResourceForm({
    endpoint: '/admin/users',
    id,
    initial,
    listPath: '/users',
    fromApi: (r) => ({
      name: r.name, email: r.email, phone: r.phone || '', password: '',
      role: r.role || 'customer', email_verified: !!r.email_verified_at,
    }),
    toPayload: (f) => {
      const p = { ...f };
      if (!p.password) delete p.password;
      return p;
    },
  });
  const { form, set, bind, isEdit } = state;

  return (
    <FormShell title={isEdit ? 'Edit user' : 'New user'} cancelTo="/users" state={state}>
      <Input label="Name" required {...bind('name')} />
      <Input label="Email address" type="email" required {...bind('email')} />
      <Input label="Phone" {...bind('phone')} />
      <Select
        label="Role"
        required
        options={opts(ROLES)}
        hint="Only admins can sign in to this admin panel"
        {...bind('role')}
      />
      <Input
        label="Password"
        type="password"
        required={!isEdit}
        autoComplete="new-password"
        hint={isEdit ? 'Leave blank to keep the current password' : 'Minimum 6 characters'}
        {...bind('password')}
      />
      <Checkbox
        label="Email verified"
        hint="Mobile app login needs a verified email"
        checked={form.email_verified}
        onChange={(e) => set('email_verified', e.target.checked)}
      />
    </FormShell>
  );
}
