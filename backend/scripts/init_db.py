"""
初始化数据库：自动建表 + 导入 pbs_final_snapshot.json 数据。
"""

import os
import json
from datetime import datetime

from sqlalchemy.orm import Session
from app.database import Base, engine, SessionLocal
from app import models


def init_db():
    # 1️⃣ 创建表（如果不存在）
    print("📦 Creating tables if not exist...")
    Base.metadata.create_all(bind=engine)

    # 2️⃣ 打开数据库会话
    db: Session = SessionLocal()

    # 3️⃣ 找到 JSON 文件路径
    json_path = os.path.join(os.path.dirname(__file__), "..", "data", "pbs_final_snapshot.json")
    json_path = os.path.abspath(json_path)

    if not os.path.exists(json_path):
        print(f"❌ JSON file not found: {json_path}")
        return

    print(f"📄 Loading data from: {json_path}")

    # 4️⃣ 读取 JSON 数据
    with open(json_path, "r") as f:
        job_data = json.load(f)

    # 5️⃣ 构造 ORM 对象
    jid = job_data["Job Id"]

    job = models.Jobs(
        job_id=jid,
        job_script=job_data.get("Job_Name"),
        report_name="test_report",
        job_owner=job_data.get("Job_Owner"),
        project=job_data.get("project"),
        group=job_data.get("group_list"),
        job_state=job_data.get("job_state"),
        queue=job_data.get("queue"),
        server=job_data.get("server"),
        output_path=job_data.get("Output_Path"),
        error_path=job_data.get("Error_Path"),
        ctime=datetime.strptime(job_data.get("ctime"), "%a %b %d %H:%M:%S %Y"),
        qtime=datetime.strptime(job_data.get("qtime"), "%a %b %d %H:%M:%S %Y"),
        stime=datetime.strptime(job_data.get("stime"), "%a %b %d %H:%M:%S %Y"),
        etime=datetime.strptime(job_data.get("mtime"), "%a %b %d %H:%M:%S %Y"),
    )

    ra = job_data["Resource_List"]
    alloc = models.ResourceAllocation(
        job_id=jid,
        ncpus=int(ra.get("ncpus", 0)),
        mem_bytes=int(ra.get("mem", "0b").replace("b", "")),
        jobfs_bytes=int(ra.get("jobfs", "0b").replace("b", "")),
        walltime_seconds=sum(
            x * int(t)
            for x, t in zip([3600, 60, 1], ra.get("walltime", "0:00:00").split(":"))
        ),
        storage=ra.get("storage"),
    )

    ru = job_data["resources_used"]
    usage = models.ResourceUsage(
        job_id=jid,
        ncpus=int(ru.get("ncpus", 0)),
        cpu_percent=int(ru.get("cpupercent", 0)),
        cput_seconds=sum(
            x * int(t)
            for x, t in zip([3600, 60, 1], ru.get("cput", "0:00:00").split(":"))
        ),
        mem_kb=int(ru.get("mem", "0kb").replace("kb", "")),
        vmem_kb=int(ru.get("vmem", "0kb").replace("kb", "")),
        jobfs_bytes=int(ru.get("jobfs", "0b").replace("b", "")),
        walltime_seconds=sum(
            x * int(t)
            for x, t in zip([3600, 60, 1], ru.get("walltime", "0:00:00").split(":"))
        ),
    )

    # 6️⃣ 写入数据库
    job.allocation = alloc
    job.usage = usage
    db.add(job)
    db.commit()
    db.close()

    print(f"✅ Successfully inserted job {jid}")


if __name__ == "__main__":
    init_db()
