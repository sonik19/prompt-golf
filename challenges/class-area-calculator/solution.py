import math
class AreaCalculator:

    def __init__(self, radius):
        self.radius = radius

    def calculate_circle_area(self):
        raise NotImplementedError

    def calculate_sphere_area(self):
        raise NotImplementedError

    def calculate_cylinder_area(self, height):
        raise NotImplementedError

    def calculate_sector_area(self, angle):
        raise NotImplementedError

    def calculate_annulus_area(self, inner_radius, outer_radius):
        raise NotImplementedError
