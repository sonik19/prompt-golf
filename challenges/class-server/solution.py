class Server:

    def __init__(self):
        self.white_list = []
        self.send_struct = {}
        self.receive_struct = {}

    def add_white_list(self, addr):
        raise NotImplementedError

    def del_white_list(self, addr):
        raise NotImplementedError

    def recv(self, info):
        raise NotImplementedError

    def send(self, info):
        raise NotImplementedError

    def show(self, type):
        raise NotImplementedError
