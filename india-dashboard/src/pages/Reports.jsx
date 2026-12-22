import Card from "../components/Card";
import SalesTable from "../components/SalesTable";

export default function Reports({ records }) {
  return (
    <Card title="Sales report">
      <SalesTable records={records} />
    </Card>
  );
}
