FROM python:3.13-slim@sha256:8ecf205d1da0963036b80808e1d91b2a92c6eb305ecf9e663b5b4934e33d0f1f
RUN pip install --no-cache-dir --no-deps pytest==9.2.0 pluggy==1.7.0 iniconfig==2.3.1 packaging==26.4 pygments==2.21.1 \
    && mkdir -p /opt/grader
COPY --chmod=444 grade.py /opt/grader/grade.py
USER 65534:65534
WORKDIR /tmp
ENTRYPOINT ["python", "-I", "/opt/grader/grade.py"]
