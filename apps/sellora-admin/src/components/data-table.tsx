"use client";

import { Table } from "antd";
import type { TableColumnsType } from "antd";

interface Column<T> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  emptyMessage?: string;
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  emptyMessage = "No data found",
}: DataTableProps<T>) {
  const tableColumns: TableColumnsType<T> = columns.map((col) => ({
    key: col.key,
    title: col.header,
    dataIndex: col.key,
    render: (_value, record) =>
      col.render ? col.render(record) : (record[col.key] as React.ReactNode),
  }));

  return (
    <Table<T>
      columns={tableColumns}
      dataSource={data}
      pagination={data.length > 8 ? { pageSize: 8, showSizeChanger: false } : false}
      rowKey={(record, index) => (typeof record.id === "string" ? record.id : String(index))}
      locale={{ emptyText: emptyMessage }}
      scroll={{ x: "max-content" }}
    />
  );
}
