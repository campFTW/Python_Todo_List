from .database import get_connection
from datetime import date


def validate_description(description):

    if description is None:
        return None

    if not isinstance(description, str):
        raise ValueError("Task description must be a string.")

    description = description.strip()

    return description if description else None


def validate_due_date(due_date):

    if due_date is None or due_date == "":
        return None

    if not isinstance(due_date, str):
        raise ValueError("Due date must be a string in YYYY-MM-DD format.")

    try:
        parsed_date = date.fromisoformat(due_date)

    except ValueError:
        raise ValueError("Invalid due date. Use YYYY-MM-DD format.")

    if parsed_date.isoformat() != due_date:
        raise ValueError("Due date must use YYYY-MM-DD format.")

    return due_date




def add_task(title , description = None , priority = "medium" , due_date = None) :
    
    if not isinstance(title , str) or not title.strip():
        raise ValueError ("Task title cannot be empty.")

    allowed_priorities = ("low" , "medium" , "high")
    
    if priority not in allowed_priorities :
        raise ValueError ("Invalid task priority.")
    description = validate_description(description)
    due_date = validate_due_date(due_date)
    
    connection = get_connection()
    
     
    try:
        
        cursor = connection.execute("""
            INSERT INTO TASKS (
            title , 
            description , 
            priority ,    
            due_date    
            )
            VALUES (? , ? , ? , ?)
             """ , 
            (
               title.strip(),
                description,
                priority,
                due_date 
                
            ) 
                
        )     
        connection.commit()
        
        return cursor.lastrowid
    
    finally :
        connection.close()
        
        
        
def get_all_tasks():
    
    connection = get_connection()
    
    try:
        rows = connection.execute(
            """
            SELECT * 
            FROM tasks
            ORDER BY id ASC
            """
            ).fetchall()
        
        return [dict(row) for row in rows]
    
    finally :
        connection.close()
        
        
def get_task_by_id (task_id) :
    
    connection = get_connection()
    
    try:
        
        row = connection.execute(
          """  
            SELECT *
            FROM tasks
            WHERE id = ? 
            """ ,
            (task_id,)
       
        ).fetchone()
        
        return dict(row) if row is not None else None
    
    finally :
        connection.close()
        
        
def update_task(task_id , updates) :
    
    allowed_fields = {
        "title",
        "description",
        "priority" , 
        "due_date"
        }
    
    if not isinstance(updates , dict) or not updates :
        raise ValueError ("Updates must be a non-empty dictionary.")
    
    invalid_fields = set(updates) - allowed_fields
    
    if invalid_fields :
        
        raise ValueError("Invalid fields provided.")
    
    updates = updates.copy()
    
    
    if "title" in updates :
        
        title = updates["title"]

        
        if not isinstance(title, str) or not title.strip():
            
            raise ValueError("Task title cannot be empty.")
        
        updates["title"] = title.strip()
        
    if "priority" in updates :
        
        if updates["priority"] not in ("low", "medium", "high"):
            raise ValueError("Invalid task priority.")
        
    if "description" in updates:
        updates["description"] = validate_description(
            updates["description"]
        )

    if "due_date" in updates:
        updates["due_date"] = validate_due_date(
            updates["due_date"]
        )

    set_clause = ", ".join(
        f"{field} = ?" for field in updates
    )
    
    set_clause += ", updated_at = CURRENT_TIMESTAMP"
    
    values = list(updates.values())
    values.append(task_id)

    connection = get_connection()
    
    try :
        
        cursor = connection.execute(
            f"""
                UPDATE tasks
                SET {set_clause}
                WHERE id = ?   
            """,
            values
        )
    
        connection.commit()
        
        return cursor.rowcount > 0
    
    finally :
        connection.close()
        
        
def delete_task(task_id) :
    
    connection = get_connection()
    
    try :
        
        cursor = connection.execute(
            """
            DELETE FROM tasks
            WHERE id = ?
           
            """,
            (task_id,)
        )
        connection.commit()
        
        return cursor.rowcount > 0

    finally :
        
        connection.close()    
        
        
def complete_task (task_id , is_completed = True) :
    
    if not isinstance(is_completed , bool) :
        raise ValueError("is_completed must be a boolean.")

    connection = get_connection()
    
    try :
        
        cursor = connection.execute(
            """
            UPDATE tasks
            SET is_completed = ? , 
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (int(is_completed) , task_id)
        )      
        
        connection.commit()
        
        return cursor.rowcount > 0
    
    finally :
        connection.close()