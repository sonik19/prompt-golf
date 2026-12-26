# IOU ledger API — Medium

Implement the class `RestAPI` in solution.py. It tracks who owes whom among a group of roommates, in the style of a REST API. There is no network or web server: requests are method calls.

- `RestAPI(database=None)` takes the starting data as a dictionary, `{"users": [<User>, ...]}`. Without it, there are no users.
- `get(url, payload=None)` and `post(url, payload=None)` handle a request. `payload` is a JSON string or `None`. Both return the response as a JSON string.

## User object

```json
{"name": "Adam", "owes": {"Bob": 12.0}, "owed_by": {"Dan": 2.75}, "balance": -9.25}
```

`owes` maps the people this user owes to the amounts, and `owed_by` the people who owe this user. `balance` is the total of `owed_by` minus the total of `owes`.

## Requests

| Request | Payload | Response |
| --- | --- | --- |
| `get("/users")` | none | `{"users": [...]}` with every user |
| `get("/users", payload)` | `{"users": ["Adam", "Bob"]}` | `{"users": [...]}` with those users, sorted by name |
| `post("/add", payload)` | `{"user": "Adam"}` | the new User object, with nothing owed and balance 0 |
| `post("/iou", payload)` | `{"lender": "Adam", "borrower": "Bob", "amount": 5.25}` | `{"users": [...]}` with the updated lender and borrower, sorted by name |

Changes are kept for later requests. New names are unique, and the names in other requests always exist.

## Netting debts

Two people never owe each other at the same time. An IOU first reduces what the lender already owes the borrower, and only the rest becomes a new debt. Leave a person out of `owes` and `owed_by` when nothing is owed between the two.

For example, if Adam owes Bob 3.0 and then lends Bob 4.0, Bob now owes Adam 1.0 and Adam owes Bob nothing.
