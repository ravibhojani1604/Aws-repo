import { CognitoIdentityProviderClient, InitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
import jwt from "jsonwebtoken";

const client = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });

export const login = async (event) => {
  try {
    const body = JSON.parse(event.body);
    const { email, password } = body;

    // Authenticate user in Cognito
    const command = new InitiateAuthCommand({
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: process.env.COGNITO_CLIENT_ID,
      AuthParameters: {
        USERNAME: email,
        PASSWORD: password
      }
    });

    const response = await client.send(command);

    // Optional: create your own JWT
    const token = jwt.sign(
      { email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Login successful",
        cognitoToken: response.AuthenticationResult,
        customToken: token
      })
    };

  } catch (error) {
    return {
      statusCode: 401,
      body: JSON.stringify({ message: error.message })
    };
  }
};
