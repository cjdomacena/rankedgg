import React, { type JSX } from 'react'
import {Link,} from 'react-router'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
type Props = {
	text:string,
	icon: JSX.Element | JSX.Element[],
  path: string
}

const PillItem:React.FC<Props> = ({text, icon, path}) => {
  return (
    <DropdownMenuItem className="p-2" render={<Link to={path} />}>
      {icon}
      <span>{text}</span>
    </DropdownMenuItem>
  );
}

export default PillItem