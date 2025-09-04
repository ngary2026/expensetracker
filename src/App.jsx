import { useState, useEffect } from "react";
import {
  Authenticator,
  Button,
  Text,
  TextField,
  Heading,
  Flex,
  View,
  Grid,
  Divider,
} from "@aws-amplify/ui-react";
import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/data";
import "@aws-amplify/ui-react/styles.css";

import outputs from "../amplify_outputs.json";

/**
 * @type {import('aws-amplify/data').Client<
 *   import('../amplify/data/resource').Schema
 * >}
 */
Amplify.configure(outputs);

const client = generateClient({
  authMode: "userPool",
});

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const hasExpenseModel = !!client?.models?.Expense;

  useEffect(() => {
    const model = client?.models?.Expense;
    if (!model?.observeQuery) {
      console.warn(
        "Expense model is not available. Check your Amplify schema and outputs."
      );
      return;
    }

    const sub = model.observeQuery().subscribe({
      next: (data) => setExpenses([...data.items]),
      error: console.error,
    });

    return () => sub.unsubscribe();
  }, []);

  async function createExpense(event) {
    event.preventDefault();
    const form = new FormData(event.target);

    const model = client?.models?.Expense;
    if (!model?.create) {
      console.warn("Cannot create expense: Expense model is missing.");
      return;
    }

    await model.create({
      name: form.get("name"),
      amount: form.get("amount"),
    });

    event.target.reset();
  }

  async function deleteExpense({ id }) {
    const model = client?.models?.Expense;
    if (!model?.delete) {
      console.warn("Cannot delete expense: Expense model is missing.");
      return;
    }

    await model.delete({ id });
  }

  return (
    <Authenticator>
      {({ signOut }) => (
        <Flex
          className="App"
          justifyContent="center"
          alignItems="center"
          direction="column"
          width="70%"
          margin="0 auto"
        >
          <Heading level={1}>Expense Tracker</Heading>
          {!hasExpenseModel && (
            <Text color="red">
              Expense model not found. Your backend defines a different model
              (e.g., Todo). Update the schema or the UI.
            </Text>
          )}

          <View as="form" margin="3rem 0" onSubmit={createExpense}>
            <Flex
              direction="column"
              justifyContent="center"
              gap="2rem"
              padding="2rem"
            >
              <TextField
                name="name"
                placeholder="Expense Name"
                label="Expense Name"
                labelHidden
                variation="quiet"
                required
              />
              <TextField
                name="amount"
                placeholder="Expense Amount"
                label="Expense Amount"
                type="float"
                labelHidden
                variation="quiet"
                required
              />
              <Button type="submit" variation="primary">
                Create Expense
              </Button>
            </Flex>
          </View>

          <Divider />

          <Heading level={2}>Expenses</Heading>
          <Grid
            margin="3rem 0"
            autoFlow="column"
            justifyContent="center"
            gap="2rem"
            alignContent="center"
          >
            {expenses.map((expense) => (
              <Flex
                key={expense.id || expense.name}
                direction="column"
                justifyContent="center"
                alignItems="center"
                gap="2rem"
                border="1px solid #ccc"
                padding="2rem"
                borderRadius="5%"
                className="box"
              >
                <View>
                  <Heading level={3}>{expense.name}</Heading>
                </View>
                <Text fontStyle="italic">${expense.amount}</Text>
                <Button
                  variation="destructive"
                  onClick={() => deleteExpense(expense)}
                >
                  Delete note
                </Button>
              </Flex>
            ))}
          </Grid>

          <Button onClick={signOut}>Sign Out</Button>
        </Flex>
      )}
    </Authenticator>
  );
}
