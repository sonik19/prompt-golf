class BoyerMooreSearch:

    def __init__(self, text, pattern):
        self.text, self.pattern = text, pattern
        self.textLen, self.patLen = len(text), len(pattern)

    def match_in_pattern(self, char):
        raise NotImplementedError

    def mismatch_in_text(self, currentPos):
        raise NotImplementedError

    def bad_character_heuristic(self):
        raise NotImplementedError
