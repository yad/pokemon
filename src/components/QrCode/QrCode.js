import { useRef, useEffect } from "react";
import QRious from "qrious";

const QrCode = ({text}) => {
  const canvas = useRef(null);
  const qrInstance = useRef(null);
  useEffect(() => {
    if (!canvas.current) {
      return;
    }

    qrInstance.current = new QRious({
      element: canvas.current,
      value: text,
      size: 640,
    });

    return () => {
      qrInstance.current = null;
    };
  }, [text]);

  return (<canvas ref={canvas} style={{width: "80%", maxWidth: "450px"}}></canvas>);
};

export default QrCode;
