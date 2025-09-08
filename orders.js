import { DynamoDBClient, PutItemCommand, UpdateItemCommand, DeleteItemCommand, QueryCommand, GetItemCommand } from "@aws-sdk/client-dynamodb";
import { v4 as uuidv4 } from "uuid";
import { unmarshall } from "@aws-sdk/util-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION });

export const createOrder = async (event) => {
  const body = JSON.parse(event.body);
  const orderId = uuidv4();

  await client.send(new PutItemCommand({
    TableName: process.env.ORDERS_TABLE,
    Item: {
      orderId: { S: orderId },
      customerId: { S: body.customerId },
      product: { S: body.product },
      price: { N: String(body.price) }
    }
  }));

  return { statusCode: 201, body: JSON.stringify({ orderId, ...body }) };
};

export const getOrdersByCustomer = async (event) => {
  const { id } = event.pathParameters;

  const result = await client.send(new QueryCommand({
    TableName: process.env.ORDERS_TABLE,
    IndexName: "CustomerOrdersIndex",
    KeyConditionExpression: "customerId = :c",
    ExpressionAttributeValues: {
      ":c": { S: id }
    }
  }));

  const customerResult = await client.send(new GetItemCommand({
    TableName: process.env.CUSTOMERS_TABLE,
    Key: { customerId: { S: id } }
  }));

  const customer = customerResult.Item ? unmarshall(customerResult.Item) : null;

  const orders = result.Items ? result.Items.map(item => {
    const { customerId, ...order } = unmarshall(item);
    return order;
  }) : [];

  const response = {
    customer,
    orders
  };

  return {
    statusCode: 200,
    body: JSON.stringify(response)
  };
};

export const updateOrder = async (event) => {
  const { id } = event.pathParameters;
  const body = JSON.parse(event.body);

  await client.send(new UpdateItemCommand({
    TableName: process.env.ORDERS_TABLE,
    Key: { orderId: { S: id } },
    UpdateExpression: "SET product = :p, price = :pr",
    ExpressionAttributeValues: {
      ":p": { S: body.product },
      ":pr": { N: String(body.price) }
    }
  }));

  return { statusCode: 200, body: JSON.stringify({ message: "Order updated" }) };
};

export const deleteOrder = async (event) => {
  const { id } = event.pathParameters;

  await client.send(new DeleteItemCommand({
    TableName: process.env.ORDERS_TABLE,
    Key: { orderId: { S: id } }
  }));

  return { statusCode: 200, body: JSON.stringify({ message: "Order deleted" }) };
};
