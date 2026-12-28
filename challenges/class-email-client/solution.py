from datetime import datetime

class EmailClient:

    def __init__(self, addr, capacity) -> None:
        self.addr = addr
        self.capacity = capacity
        self.inbox = []

    def send_to(self, recv, content, size):
        raise NotImplementedError

    def fetch(self):
        raise NotImplementedError

    def is_full_with_one_more_email(self, size):
        raise NotImplementedError

    def get_occupied_size(self):
        raise NotImplementedError

    def clear_inbox(self, size):
        raise NotImplementedError
