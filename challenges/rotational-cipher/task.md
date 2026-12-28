# Rotational Cipher — Easy

Create an implementation of the rotational cipher, also sometimes called the Caesar cipher.

The Caesar cipher is a simple shift cipher that relies on transposing all the letters in the alphabet using an integer key between `0` and `26`. Using a key of `0` or `26` will always yield the same output due to modular arithmetic. The letter is shifted for as many values as the value of the key.

The general notation for rotational ciphers is `ROT + <key>`. The most commonly used rotational cipher is `ROT13`.

A `ROT13` on the Latin alphabet would be as follows:

```text
Plain:  abcdefghijklmnopqrstuvwxyz
Cipher: nopqrstuvwxyzabcdefghijklm
```

It is stronger than the Atbash cipher because it has 27 possible keys, and 25 usable keys.

Ciphertext is written out in the same formatting as the input including spaces and punctuation.

## Examples

- ROT5 `omg` gives `trl`
- ROT0 `c` gives `c`
- ROT26 `Cool` gives `Cool`
- ROT13 `The quick brown fox jumps over the lazy dog.` gives `Gur dhvpx oebja sbk whzcf bire gur ynml qbt.`
- ROT13 `Gur dhvpx oebja sbk whzcf bire gur ynml qbt.` gives `The quick brown fox jumps over the lazy dog.`

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def rotate(text, key):
    raise NotImplementedError
```

## Examples

These come from the 10 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_rotate_a_by_0_same_output_as_input(self):
    self.assertEqual(rotate("a", 0), "a")

def test_rotate_a_by_1(self):
    self.assertEqual(rotate("a", 1), "b")

def test_rotate_all_letters(self):
    self.assertEqual(
        rotate("The quick brown fox jumps over the lazy dog.", 13),
        "Gur dhvpx oebja sbk whzcf bire gur ynml qbt.",
    )
```
