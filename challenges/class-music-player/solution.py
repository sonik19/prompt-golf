import random

class MusicPlayer:

    def __init__(self):
        self.playlist = []
        self.current_song = None
        self.volume = 50

    def add_song(self, song):
        raise NotImplementedError

    def remove_song(self, song):
        raise NotImplementedError

    def play(self):
        raise NotImplementedError

    def stop(self):
        raise NotImplementedError

    def switch_song(self):
        raise NotImplementedError

    def previous_song(self):
        raise NotImplementedError

    def set_volume(self, volume):
        raise NotImplementedError

    def shuffle(self):
        raise NotImplementedError
