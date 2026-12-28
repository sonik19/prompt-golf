import sqlite3

class MovieTicketDB:

    def __init__(self, db_name):
        self.connection = sqlite3.connect(db_name)
        self.cursor = self.connection.cursor()
        self.create_table()

    def create_table(self):
        raise NotImplementedError

    def insert_ticket(self, movie_name, theater_name, seat_number, customer_name):
        raise NotImplementedError

    def search_tickets_by_customer(self, customer_name):
        raise NotImplementedError

    def delete_ticket(self, ticket_id):
        raise NotImplementedError
