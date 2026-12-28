# Run-Length Encoding — Easy

Implement run-length encoding and decoding.

Run-length encoding (RLE) is a simple form of data compression, where runs (consecutive data elements) are replaced by just one data value and count.

For example we can represent the original 53 characters with only 13.

```text
"WWWWWWWWWWWWBWWWWWWWWWWWWBBBWWWWWWWWWWWWWWWWWWWWWWWWB"  ->  "12WB12W3B24WB"
```

RLE allows the original data to be perfectly reconstructed from the compressed data, which makes it a lossless data compression.

```text
"AABCCCDEEEE"  ->  "2AB3CD4E"  ->  "AABCCCDEEEE"
```

For simplicity, you can assume that the unencoded string will only contain the letters A through Z (either lower or upper case) and whitespace. This way data to be encoded will never contain any numbers and numbers inside data to be decoded always represent the count for the following character.

## Interface

Implement this in solution.py, keeping every name and signature:

```python
def decode(string):
    raise NotImplementedError


def encode(string):
    raise NotImplementedError
```

## Examples

These come from the 13 tests that grade your solution, and are methods of a `unittest.TestCase`:

```python
def test_encode_single_characters_mixed_with_repeated_characters(self):
    self.assertMultiLineEqual(
        encode("WWWWWWWWWWWWBWWWWWWWWWWWWBBBWWWWWWWWWWWWWWWWWWWWWWWWB"),
        "12WB12W3B24WB",
    )

def test_decode_single_characters_with_repeated_characters(self):
    self.assertMultiLineEqual(
        decode("12WB12W3B24WB"),
        "WWWWWWWWWWWWBWWWWWWWWWWWWBBBWWWWWWWWWWWWWWWWWWWWWWWWB",
    )

def test_encode_followed_by_decode_gives_original_string(self):
    self.assertMultiLineEqual(decode(encode("zzz ZZ  zZ")), "zzz ZZ  zZ")
```
