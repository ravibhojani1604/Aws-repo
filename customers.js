import { DynamoDBClient, PutItemCommand, GetItemCommand, UpdateItemCommand, DeleteItemCommand } from "@aws-sdk/client-dynamodb";
import { v4 as uuidv4 } from "uuid";
import { unmarshall } from "@aws-sdk/util-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION});

export const createCustomer = async (event) => {
  const body = JSON.parse(event.body);
  const customerId = uuidv4();

  await client.send(new PutItemCommand({
    TableName: process.env.CUSTOMERS_TABLE,
    Item: {
      name: { S: body.name },
      email: { S: body.email },
      customerId: { S: customerId }
    }
  }));

  return { statusCode: 201, body: JSON.stringify({ customerId, ...body }) };
};

export const getCustomer = async (event) => {
  const { id } = event.pathParameters;

  const result = await client.send(new GetItemCommand({
    TableName: process.env.CUSTOMERS_TABLE,
    Key: { customerId: { S: id } }
  }));

  if (!result.Item) {
    return { statusCode: 404, body: JSON.stringify({ message: "Customer not found" }) };
  }

  // Convert DynamoDB item to normal JSON
  const customer = unmarshall(result.Item);

  return { statusCode: 200, body: JSON.stringify(customer) };
};

export const updateCustomer = async (event) => {
  const { id } = event.pathParameters;
  const body = JSON.parse(event.body);

  await client.send(new UpdateItemCommand({
    TableName: process.env.CUSTOMERS_TABLE,
    Key: { customerId: { S: id } },
    UpdateExpression: "SET #n = :n, email = :e",
    ExpressionAttributeNames: { "#n": "name" },
    ExpressionAttributeValues: {
      ":n": { S: body.name },
      ":e": { S: body.email }
    }
  }));

  return { statusCode: 200, body: JSON.stringify({ message: "Customer updated" }) };
};

export const deleteCustomer = async (event) => {
  const { id } = event.pathParameters;

  await client.send(new DeleteItemCommand({
    TableName: process.env.CUSTOMERS_TABLE,
    Key: { customerId: { S: id } }
  }));

  return { statusCode: 200, body: JSON.stringify({ message: "Customer deleted" }) };
};
