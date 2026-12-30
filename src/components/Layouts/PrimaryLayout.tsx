import React, { type JSX } from "react";

type Props = {
  className?: string;
  children: JSX.Element | JSX.Element[];
};

const PrimaryLayout = ({ className = "", children }: Props) => {
  return <section className={`h-full w-full ${className} min-h-[calc(100vh - 60px)]`}>{children}</section>;
};

export default PrimaryLayout;
