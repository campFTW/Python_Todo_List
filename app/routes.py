from flask import Blueprint , jsonify , request
from .manager import (get_all_tasks ,
                      get_task_by_id ,
                      add_task ,
                      update_task,
                      delete_task,
                      complete_task
                      )


api = Blueprint("api" , __name__ , url_prefix = "/api")

@api.get("/health")
def health_check():

    return jsonify({
        "status": "ok",
        "message": "Todo List API is running."
    })
    
@api.get("/tasks")
def get_tasks() :
   
    tasks = get_all_tasks()
    
    return jsonify(tasks) , 200
    
@api.get("/tasks/<int:task_id>")  
def get_task(task_id) :
    
    task = get_task_by_id(task_id)  
    
    if task is None :
        return jsonify(
            {
                "error" : "task not found."
             }
             ) , 404
        
    return jsonify(task) , 200


@api.post("/tasks")
def create_task() :
    
    data = request.get_json(silent=True)
    
    if not isinstance(data , dict) :
        
        return jsonify({
            "error" : "Request body must be a JSON object."
        }) , 400
        
    try :
        task_id = add_task(
          title = data.get("title"),
          description = data.get("description"), 
          priority = data.get("priority" , "medium"), 
          due_date = data.get("due_date")
        )    
        
    except ValueError as error :
        return jsonify({
            "error" : str(error)
        }) , 400
        
    return jsonify({
      "message" : "Task created successfully.",
      "task_id": task_id  
    }) , 201  
    

@api.patch("/tasks/<int:task_id>")
def edit_task(task_id) :
    data = request.get_json(silent = True)
    
    if not isinstance(data , dict) :
        return jsonify({
            
            "error" : "Request body must be a JSON object."
             
             }) , 400
        
        
    try :
        
        updated = update_task(task_id , data)  
        
    except ValueError as error :
        return jsonify({
            "error" : str(error)  
        }) , 400
        
    if not updated :
        return jsonify({
            
            "error": "Task not found."
       
        }) , 404
        
    task = get_task_by_id(task_id)
    
    return jsonify({
        "message": "Task updated successfully.",
        "task": task
    }), 200
    
    
    
@api.delete("/tasks/<int:task_id>")  
def remove_task(task_id):
    
    deleted = delete_task(task_id)
     
    if not deleted:
        return jsonify({
            "error": "Task not found."
        }), 404

    
    return jsonify({
        "message": "Task deleted successfully."
    }), 200
    

@api.patch("/tasks/<int:task_id>/complete")
def toggle_task_completion(task_id):

    data = request.get_json(silent = True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Request body must be a JSON object."
        }), 400

    if "is_completed" not in data:
        return jsonify({
            "error": "is_completed field is required."
        }), 400

    try:

        updated = complete_task(
            task_id,
            data["is_completed"]
        )

    except ValueError as error:

        return jsonify({
            "error": str(error)
        }), 400

    if not updated:
        return jsonify({
            "error": "Task not found."
        }), 404

    task = get_task_by_id(task_id)

    return jsonify({
        "message": "Task completion status updated successfully.",
        "task": task
    }), 200
    
    