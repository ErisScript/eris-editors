if exists("b:current_syntax")
  finish
endif

syn keyword erisControl if else for of in while do switch case default break continue return try catch finally throw async await import export from as
syn keyword erisDecl const let function class struct interface type extends implements static declare constructor
syn keyword erisOp new unsafe atomic this super typeof instanceof
syn keyword erisConst true false null
syn keyword erisType int int8 int16 int32 int64 int128 uint8 uint16 uint32 uint64 uint128 usize float float32 float64 number bool boolean string stringview char char32 byte void ptr cstr
syn keyword erisBuiltin console Math JSON Promise Map Set Channel Error String TextEncoder TextDecoder parseInt parseFloat

syn match erisLineComment "//.*$"
syn region erisBlockComment start="/\*" end="\*/"
syn region erisString start=+"+ skip=+\\\\\|\\"+ end=+"+
syn region erisString start=+'+ skip=+\\\\\|\\'+ end=+'+
syn region erisTemplate start=+`+ skip=+\\\\\|\\`+ end=+`+ contains=erisTemplateExpr
syn region erisTemplateExpr matchgroup=Special start=+\${+ end=+}+ contained contains=TOP
syn match erisNumber "\<\d[0-9_]*\(\.[0-9_]\+\)\?\([eE][+-]\?[0-9_]\+\)\?\>"
syn match erisNumber "\<0[xX][0-9a-fA-F_]\+\>"
syn match erisNumber "\<0[bB][01_]\+\>"
syn match erisJsxTag "<\/\?[A-Z][A-Za-z0-9_]*"

hi def link erisControl Keyword
hi def link erisDecl StorageClass
hi def link erisOp Operator
hi def link erisConst Constant
hi def link erisType Type
hi def link erisBuiltin Identifier
hi def link erisLineComment Comment
hi def link erisBlockComment Comment
hi def link erisString String
hi def link erisTemplate String
hi def link erisNumber Number
hi def link erisJsxTag Tag

let b:current_syntax = "erisscript"
