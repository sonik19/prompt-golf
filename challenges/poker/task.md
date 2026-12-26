# Best poker hand — Medium

Implement `best_hands(hands)` in solution.py. It picks the winning hand or hands from a list of poker hands.

`hands` is a nonempty list of strings. Each has five cards separated by single spaces, in any order, such as `"4S 5S 7H 8D JC"`. A card is a rank (`2` to `10`, `J`, `Q`, `K`, `A`) followed by a suit (`S`, `H`, `D`, `C`).

Return a list of the winning strings, unchanged. If several hands tie for best, return all of them in input order. Suits never break a tie. Several decks may be in play, so different hands can hold the same card. No hand has five cards of one rank.

Categories, best first, and how to break ties inside each:

1. **Straight flush**: a straight in one suit. Highest card of the straight.
2. **Four of a kind**: rank of the four, then the fifth card.
3. **Full house**: three of one rank and two of another. Rank of the three, then of the pair.
4. **Flush**: five cards of one suit. Highest card, then the next highest, down to the last.
5. **Straight**: five consecutive ranks. Highest card of the straight.
6. **Three of a kind**: rank of the three, then the other cards from high to low.
7. **Two pairs**: higher pair, then lower pair, then the fifth card.
8. **One pair**: rank of the pair, then the other cards from high to low.
9. **High card**: highest card, then the next highest, down to the last.

Aces are high, but can also start the straight A 2 3 4 5, whose highest card is then the 5. An ace cannot be in the middle, so Q K A 2 3 is not a straight.

Example:

```python
best_hands(["4D 5S 6S 8D 3C", "3S 4S 5D 6H JH", "3H 4H 5C 6C JD"])
# ["3S 4S 5D 6H JH", "3H 4H 5C 6C JD"]
```
