class JobMarketplace:

    def __init__(self):
        self.job_listings = []
        self.resumes = []

    def post_job(self, job_title, company, requirements):
        raise NotImplementedError

    def remove_job(self, job):
        raise NotImplementedError

    def submit_resume(self, name, skills, experience):
        raise NotImplementedError

    def withdraw_resume(self, resume):
        raise NotImplementedError

    def search_jobs(self, criteria):
        raise NotImplementedError

    def get_job_applicants(self, job):
        raise NotImplementedError

    @staticmethod
    def matches_requirements(resume, requirements):
        raise NotImplementedError
