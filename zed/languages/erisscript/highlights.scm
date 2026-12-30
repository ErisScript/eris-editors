; ErisScript highlight queries for Zed (built on tree-sitter-typescript/tsx)
(comment) @comment
(string) @string
(template_string) @string
(number) @number

[
  "const"
  "let"
  "function"
  "async"
  "await"
  "return"
  "if"
  "else"
  "for"
  "of"
  "in"
  "while"
  "do"
  "switch"
  "case"
  "default"
  "break"
  "continue"
  "try"
  "catch"
  "finally"
  "throw"
  "class"
  "interface"
  "type"
  "extends"
  "implements"
  "new"
  "static"
  "import"
  "export"
  "from"
  "as"
  "declare"
  "typeof"
  "instanceof"
] @keyword

[
  (this)
  (super)
] @variable.special

((identifier) @keyword
  (#any-of? @keyword "struct" "unsafe" "atomic"))

((identifier) @type.builtin
  (#any-of? @type.builtin
    "int" "int8" "int16" "int32" "int64" "int128"
    "uint8" "uint16" "uint32" "uint64" "uint128" "usize"
    "float" "float32" "float64" "number"
    "bool" "boolean" "string" "stringview" "char" "char32" "byte"
    "void" "ptr" "cstr"))

[
  (true)
  (false)
  (null)
] @constant.builtin

(function_declaration name: (identifier) @function)
(class_declaration name: (type_identifier) @type)
(interface_declaration name: (type_identifier) @type)
(type_alias_declaration name: (type_identifier) @type)
(method_definition name: (property_identifier) @function.method)
(call_expression function: (identifier) @function)
(call_expression function: (member_expression property: (property_identifier) @function.method))
(jsx_opening_element name: (identifier) @tag)
(jsx_closing_element name: (identifier) @tag)
(jsx_self_closing_element name: (identifier) @tag)
(jsx_attribute (property_identifier) @attribute)
