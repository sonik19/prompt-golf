class WeatherSystem:

    def __init__(self, city) -> None:
        self.temperature = None
        self.weather = None
        self.city = city
        self.weather_list = {}

    def query(self, weather_list, tmp_units = 'celsius'):
        raise NotImplementedError

    def set_city(self, city):
        raise NotImplementedError

    def celsius_to_fahrenheit(self):
        raise NotImplementedError

    def fahrenheit_to_celsius(self):
        raise NotImplementedError
