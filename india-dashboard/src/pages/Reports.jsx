import { useEffect, useState } from "react";
import Card from "../components/Card";
import SalesTable from "../components/SalesTable";

const PAGE_SIZE = 50;

export default function Reports({ records }) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [records]);

  const pageCount = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visibleRecords = records.slice(start, start + PAGE_SIZE);

  return (
    <Card title="Sales report">
      <p>
        {records.length === 0
          ? "No matching transaction lines."
          : `Showing ${start + 1}–${start + visibleRecords.length} of ${records.length} matching lines.`}
      </p>

      <SalesTable
        records={visibleRecords}
        label="Transaction lines on the current report page"
      />

      {pageCount > 1 && (
        <nav aria-label="Report pages">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            Previous
          </button>
          <span aria-live="polite">
            {" "}
            Page {currentPage} of {pageCount}{" "}
          </span>
          <button
            type="button"
            disabled={currentPage === pageCount}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </Card>
  );
}
