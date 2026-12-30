import { Dispatch, SetStateAction } from 'react'
import { FaArrowCircleDown } from 'react-icons/fa'
import { Button } from '@/components/ui/button'

type Props = {
	show:number,
	total:number,
	increment: number
	setShow: Dispatch<SetStateAction<number>>
}

const ShowMore = ({show, total, increment, setShow}: Props) => {
  return (
    <>
      {show < total ? (
        <div className="container mx-auto p-4 grid place-items-center">
          <Button
            variant="outline"
            size="lg"
            onClick={() =>
              setShow(() => (show + increment < total ? show + increment : total))
            }>
            View More <FaArrowCircleDown className="ml-1 animate-bounce" />
          </Button>
          <Button
            variant="link"
            size="sm"
            className="mt-2"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            Back to Top
          </Button>
        </div>
      ) : (
        <div className="container mx-auto p-4 grid place-items-center">
          <p>End of Matches</p>
          <Button
            variant="link"
            size="sm"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            Back to Top
          </Button>
        </div>
      )}
    </>
  );
}

export default ShowMore