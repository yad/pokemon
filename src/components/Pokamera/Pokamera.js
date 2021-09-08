import React from "react";
import QrReader from 'react-qr-scanner'

const Pokamera = () => {
  const [state, setState] = React.useState({
    delay: 100,
    result: 'No result',
  });

  const handleScan = (data) => {
    console.log(data);
    const {text} = data;
    if (text) {
      setState({
        result: text
      });
    }
  }
  const handleError = (err) => {
    console.error(err);
  };

  const previewStyle = {
    height: 240,
    width: 320,
  }

  return (
    <div>
      <QrReader
        delay={state.delay}
        style={previewStyle}
        onError={handleError}
        onScan={handleScan}
        />
      <p>{state.result}</p>
    </div>
  );
};

export default Pokamera;
