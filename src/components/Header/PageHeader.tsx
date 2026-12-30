import React, { type JSX } from 'react'

type Props = {
	icon: JSX.Element;
	title: string | JSX.Element | JSX.Element[]
	className?:string | null
}

const PageHeader = ({icon, title, className = null}: Props) => {
  return (
    <div className={`flex gap-3 ${className ? className : 'items-center'}`}>
      <span className="shrink-0 text-muted-foreground [&>svg]:m-0" aria-hidden="true">{icon}</span>
      {typeof title === "string" ? (
        <h1 className="text-3xl leading-[1.05] font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">{title}</h1>
      ) : (
        title
      )}
    </div>
  );
}

export default PageHeader