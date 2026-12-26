def on_response(response, posting):
    if response.is_success:
        posting.set_variable("TOKEN", response.json()["token"])
