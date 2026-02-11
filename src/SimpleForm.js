import React from "react";
import Greetings from "./Greetings";


class SimpleForm extends React.Component {
  render() {
    return (
      <div>
        <input type="text" name="firstName" />
        <Greetings firstName="John" />
      </div>
    );
  }
}

export default SimpleForm;