import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import Pagination from './Pagination';

const meta: Meta<typeof Pagination> = {
  title: 'Design System/Pagination',
  component: Pagination,
};
export default meta;

type Story = StoryObj<typeof Pagination>;

function Wired({ total, initialPageSize = 20 }: { total: number; initialPageSize?: number }) {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  return (
    <Pagination
      page={page}
      pageCount={pageCount}
      pageSize={pageSize}
      total={total}
      onPageChange={setPage}
      onPageSizeChange={(size) => {
        setPageSize(size);
        setPage(0);
      }}
    />
  );
}

// The real 132-claim set, page 1 of 7 at the default page size.
export const FullClaimSet: Story = { render: () => <Wired total={132} /> };
export const SinglePage: Story = { render: () => <Wired total={14} /> };
