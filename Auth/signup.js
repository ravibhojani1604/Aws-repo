import { CognitoIdentityProviderClient, SignUpCommand, AdminConfirmSignUpCommand } from "@aws-sdk/client-cognito-identity-provider";
import bcrypt from "bcryptjs";

const client = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });

export const signup = async (event) => {
  try {
    const body = JSON.parse(event.body);
    const { email, password, name } = body;

    // Signup user in Cognito
    const command = new SignUpCommand({
      ClientId: process.env.COGNITO_CLIENT_ID,
      Username: email,
      Password: password,
      UserAttributes: [
        { Name: "email", Value: email },
        { Name: "name", Value: name }
      ]
    });

    const response = await client.send(command);

    const confirmCommand = new AdminConfirmSignUpCommand({
      UserPoolId: process.env.COGNITO_USER_POOL_ID,
      Username: email
    });
    await client.send(confirmCommand);

    return {
      statusCode: 200,
      body: JSON.stringify({ message: "User signed up successfully", response })
    };

  } catch (error) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: error.message })
    };
  }
};
