import React, { Dispatch, SetStateAction } from "react";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

type Props = {
  show: number;
  setShow: Dispatch<SetStateAction<number>>;
  total: number;
};

const ShowingCount = ({ show, total, setShow }: Props) => {
  return (
    <div className="2xl:w-40 xl:w-40  lg:w-40  md:w-40  w-full">
      <NativeSelect
        className="w-full"
        aria-label="Results to show"
        onChange={(e) => setShow(Number(e.target.value))}
        defaultValue={show}
      >
        <NativeSelectOption value={show} disabled>{show}</NativeSelectOption>
        <NativeSelectOption value={15}>15</NativeSelectOption>
        <NativeSelectOption value={25}>25</NativeSelectOption>
        <NativeSelectOption value={50}>50</NativeSelectOption>
        <NativeSelectOption value={total}>{total}</NativeSelectOption>
      </NativeSelect>
      <p className="mt-2 text-right text-xs text-muted-foreground">
        Showing <span className="font-bold">{show}</span> of {total} results
      </p>
    </div>
  );
};

export default ShowingCount;
