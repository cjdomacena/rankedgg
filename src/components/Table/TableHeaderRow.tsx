import type { JSX } from "react";
import { HeaderGroup } from "@tanstack/react-table";
import { THeroTrend } from "../../types";
import { TableFeatures } from "./features";
import TableHeaderItem from "./TableHeaderItem";

type Props = {
  headerGroup: HeaderGroup<TableFeatures, THeroTrend>[];
};

const TableHeaderRow = ({ headerGroup }:Props): JSX.Element => {
  return (
    <thead>
      {headerGroup.map((header) => (
        <TableHeaderItem headerItem={header} key={header.id} />
      ))}
    </thead>
  );
};

export default TableHeaderRow;
