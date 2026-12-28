class NLPDataProcessor:

    def construct_stop_word_list(self):
        raise NotImplementedError
    def remove_stop_words(self, string_list, stop_word_list):
        raise NotImplementedError
    def process(self, string_list):
        raise NotImplementedError
