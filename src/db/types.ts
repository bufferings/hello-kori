import { Generated } from "kysely";

export interface Todo {
  id: Generated<number>;
  text: string;
  done: boolean;
  created_at: Generated<Date>;
}

export interface Database {
  todos: Todo;
}
