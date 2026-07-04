import { useEffect, useRef, useState } from 'react';
import { Button, ConfirmDialog } from '../../../components/base';
import type { components } from '../../../api/schema';
import { useDeleteEmployee, useEmployeesInfinite } from '../queries';
import type { EmployeeFilters } from '../schema';
import { EmployeeCard } from './EmployeeCard';
import { EmployeeFormDialog } from './EmployeeFormDialog';

type Employee = components['schemas']['Employee'];

/**
 * Infinite-scrolling grid of employee cards. Pages are fetched as a sentinel at
 * the bottom scrolls into view (IntersectionObserver); a button is offered as a
 * keyboard/no-JS fallback.
 */
export function EmployeeList({ filters }: { filters: EmployeeFilters }) {
  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useEmployeesInfinite(filters);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // A single edit dialog and delete confirmation are shared across all cards,
  // targeting whichever employee the user acted on.
  const [editing, setEditing] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState<Employee | null>(null);
  const deleteEmployee = useDeleteEmployee();

  const confirmDelete = () => {
    if (!deleting) return;
    deleteEmployee.mutate(deleting.userId, {
      onSuccess: () => setDeleting(null),
    });
  };

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { rootMargin: '200px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return <SkeletonGrid />;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="text-sm text-neutral-500">Couldn't load employees.</p>
        <Button variant="secondary" size="sm" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const employees = data?.pages.flatMap((page) => page.items) ?? [];

  if (employees.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-neutral-500">
        No employees match your filters.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {employees.map((employee) => (
          <EmployeeCard
            key={employee.userId}
            employee={employee}
            onEdit={setEditing}
            onDelete={setDeleting}
          />
        ))}
      </div>

      {/* Sentinel + fallback control for loading the next page. */}
      <div ref={sentinelRef} className="flex justify-center py-2">
        {isFetchingNextPage ? (
          <span className="text-sm text-neutral-400">Loading more…</span>
        ) : hasNextPage ? (
          <Button variant="secondary" size="sm" onClick={() => void fetchNextPage()}>
            Load more
          </Button>
        ) : (
          <span className="text-sm text-neutral-400">
            {employees.length} employee{employees.length === 1 ? '' : 's'} — end of list
          </span>
        )}
      </div>

      <EmployeeFormDialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        employee={editing ?? undefined}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete employee?"
        description={
          deleting
            ? `This permanently removes ${deleting.first_name} ${deleting.last_name}. This can't be undone.`
            : undefined
        }
        confirmLabel="Delete"
        destructive
        loading={deleteEmployee.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-32 animate-pulse rounded-card border border-neutral-200 bg-neutral-100"
        />
      ))}
    </div>
  );
}
