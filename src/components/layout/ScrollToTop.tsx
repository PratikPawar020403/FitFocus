import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    toast.dismiss();
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};

export default ScrollToTop;
