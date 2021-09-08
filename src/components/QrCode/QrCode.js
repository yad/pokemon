import React, {useRef, useEffect} from "react";
import QRious from "qrious";

const QrCode = ({text}) => {
  const canvas = useRef(null);
  useEffect(() => {
    if (canvas !== null && canvas.current !== null) {
      const qr = new QRious({
          element: canvas.current,
          value: text,
          size: 640,
      });
      console.log(qr);
    }
  });

  return (<canvas ref={canvas} style={{width: "80%", maxWidth: "450px"}}></canvas>);
};

export default QrCode;
