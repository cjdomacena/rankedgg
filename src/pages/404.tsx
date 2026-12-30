import { useParams } from "react-router";
import NotFound from "../components/Error/NotFound";

const PageNotFound = () => {
  const { message } = useParams();

  return <NotFound message={message} />;
};

export default PageNotFound;
