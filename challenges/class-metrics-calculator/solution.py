class MetricsCalculator:

    def __init__(self):
        self.true_positives = 0
        self.false_positives = 0
        self.false_negatives = 0
        self.true_negatives = 0

    def update(self, predicted_labels, true_labels):
        raise NotImplementedError

    def precision(self, predicted_labels, true_labels):
        raise NotImplementedError

    def recall(self, predicted_labels, true_labels):
        raise NotImplementedError

    def f1_score(self, predicted_labels, true_labels):
        raise NotImplementedError

    def accuracy(self, predicted_labels, true_labels):
        raise NotImplementedError
