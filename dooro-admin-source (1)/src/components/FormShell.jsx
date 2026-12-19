import { Button, ButtonLink, Card, PageHeader, Spinner } from './ui';

export default function FormShell({ title, cancelTo, state, side, children }) {
  const { isEdit, loading, loadError, saving, submit } = state;

  if (loading) return <Spinner />;
  if (loadError) return <Card className="p-6 text-sm text-red-600">{loadError}</Card>;

  return (
    <>
      <PageHeader title={title} />

      <form onSubmit={submit}>
        <div className={side ? 'grid gap-6 lg:grid-cols-3' : 'max-w-2xl'}>
          <Card className={side ? 'space-y-4 p-5 lg:col-span-2' : 'space-y-4 p-5'}>{children}</Card>
          {side && <div className="space-y-6">{side}</div>}
        </div>

        <div className="mt-6 flex gap-3">
          <Button type="submit" loading={saving}>{isEdit ? 'Save changes' : 'Create'}</Button>
          <ButtonLink to={cancelTo} variant="ghost">Cancel</ButtonLink>
        </div>
      </form>
    </>
  );
}
